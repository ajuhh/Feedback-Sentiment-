
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions, generics
from django.contrib.auth import authenticate, get_user_model
from rest_framework.authtoken.models import Token
from .serializers import RegisterSerializer, LoginSerializer, FeedbackSerializer
from .models import Feedback
from django.contrib.auth.models import User


try:
    import nltk
    from nltk.sentiment.vader import SentimentIntensityAnalyzer
    _sid = SentimentIntensityAnalyzer()
    def analyze(text):
        s = _sid.polarity_scores(text)['compound']
        if s >= 0.05:
            label = 'positive'
        elif s <= -0.05:
            label = 'negative'
        else:
            label = 'neutral'
        return label, s
except Exception:
    def analyze(text):
        t = text.lower()
        pos_words = ['good','great','happy','love','excellent','nice','awesome']
        neg_words = ['bad','sad','hate','terrible','awful','worst']
        p = sum(w in t for w in pos_words)
        n = sum(w in t for w in neg_words)
        score = (p - n) / (max(1, p + n))
        if score > 0:
            label = 'positive'
        elif score < 0:
            label = 'negative'
        else:
            label = 'neutral'
        return label, score

User = get_user_model()


class RegisterAPIView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            token, _ = Token.objects.get_or_create(user=user)
            return Response({
                'token': token.key,
                'username': user.username,
                'name': user.first_name
            })
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginAPIView(APIView):
    permission_classes = ()

    def post(self, request):
        try:
            data = request.data
            email = data.get('email')
            password = data.get('password')

            user = authenticate(username=email, password=password)

            # Special admin login
            if user is None and email == 'admin@gmail.com' and password == 'admin123':
                admin_user, created = User.objects.get_or_create(
                    username='admin',
                    defaults={'email':'admin@gmail.com','first_name':'Admin'}
                )
                if created:
                    admin_user.set_password('admin123')
                    admin_user.is_staff = True
                    admin_user.is_superuser = True
                    admin_user.save()
                token, _ = Token.objects.get_or_create(user=admin_user)
                return Response({'token': token.key, 'username': admin_user.username, 'admin': True})

            # Normal user login
            if user:
                token, _ = Token.objects.get_or_create(user=user)
                return Response({
                    'token': token.key,
                    'username': user.username,
                    'name': getattr(user, 'first_name', ''),
                    'admin': bool(user.is_superuser)
                })

            return Response({'detail': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

        except Exception as e:
            import traceback; traceback.print_exc()
            return Response({'detail': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class FeedbackListCreateAPIView(generics.ListCreateAPIView):
    serializer_class = FeedbackSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        user = self.request.user
        # Admin sees all feedback
        if user.is_superuser:
            return Feedback.objects.all().order_by('-created_at')
        return Feedback.objects.filter(user=user).order_by('-created_at')

    def perform_create(self, serializer):
        text = serializer.validated_data.get('text')
        label, score = analyze(text)
        serializer.save(user=self.request.user, sentiment=label, score=score)

# ------------------ STATS API ------------------
class StatsAPIView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        user = request.user
        if not user.is_superuser:
            return Response({'detail':'Forbidden'}, status=status.HTTP_403_FORBIDDEN)
        total = Feedback.objects.count()
        pos = Feedback.objects.filter(sentiment='positive').count()
        neg = Feedback.objects.filter(sentiment='negative').count()
        neu = Feedback.objects.filter(sentiment='neutral').count()
        return Response({'total': total, 'positive': pos, 'negative': neg, 'neutral': neu})

# ------------------ ADMIN: USERS + THEIR FEEDBACK ------------------
class AdminUserFeedbackAPIView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        user = request.user
        if not user.is_superuser:
            return Response([], status=status.HTTP_403_FORBIDDEN)  # return empty array instead of object

        all_users = User.objects.exclude(is_superuser=True)
        data = []
        for u in all_users:
            feedbacks = Feedback.objects.filter(user=u).order_by('-created_at')
            fb_list = [{
                'text': f.text,
                'sentiment': f.sentiment,
                'score': f.score,
                'created_at': f.created_at
            } for f in feedbacks]
            data.append({
                'username': u.username,
                'email': u.email,
                'feedback': fb_list
            })
        return Response(data)  # always an array

from rest_framework import permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import Feedback

class DeleteFeedbackAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, pk):
        user = request.user
        try:
            feedback = Feedback.objects.get(pk=pk)
        except Feedback.DoesNotExist:
            return Response({'detail': 'Feedback not found'}, status=status.HTTP_404_NOT_FOUND)

        if not user.is_superuser and feedback.user != user:
            return Response({'detail': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)

        feedback.delete()
        return Response({'detail': 'Deleted successfully'}, status=status.HTTP_200_OK)

