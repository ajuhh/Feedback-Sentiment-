from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
class Command(BaseCommand):
    help = 'Create default admin user: admin / admin123'
    def handle(self, *args, **options):
        if not User.objects.filter(username='admin').exists():
            u = User.objects.create_superuser('admin','admin@example.com','admin123')
            Token.objects.get_or_create(user=u)
            self.stdout.write(self.style.SUCCESS('Created admin/admin123'))
        else:
            self.stdout.write('Admin already exists')
