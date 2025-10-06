from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Profile, Feedback

class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField()
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True)
    mobile = serializers.CharField(allow_blank=True, required=False)

    def validate(self, data):
        if data['password'] != data['confirm_password']:
            raise serializers.ValidationError('Passwords do not match')
        if User.objects.filter(email=data['email']).exists():
            raise serializers.ValidationError('Email already registered')
        return data

    def create(self, validated_data):
        email = validated_data['email']
        password = validated_data['password']
        name = validated_data['name']
        mobile = validated_data.get('mobile','')
        user = User.objects.create_user(username=email, email=email, password=password, first_name=name)
        Profile.objects.create(user=user, mobile=mobile)
        return user

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = ('mobile',)

class UserSerializer(serializers.ModelSerializer):
    profile = ProfileSerializer(read_only=True)
    class Meta:
        model = User
        fields = ('id','username','first_name','email','profile')

class FeedbackSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    class Meta:
        model = Feedback
        fields = ('id','user','text','sentiment','score','created_at')
        read_only_fields = ('sentiment','score','user','created_at')
