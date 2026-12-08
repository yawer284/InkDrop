import secrets
import string
from django.contrib.auth.hashers import make_password
from django.core.management.base import BaseCommand, CommandError
from accounts.models import Users


class Command(BaseCommand):
    help = 'Create a new Staff account (Operator or Delivery_Agent) with hashed password'

    def handle(self, *args, **options):
        self.stdout.write(self.style.MIGRATE_HEADING('\n=== InkDrop Staff Account Creator ==='))
        self.stdout.write('Select Role:\n  [1] Operator (Print Press)\n  [2] Delivery_Agent (Courier)')

        choice = input('Enter choice (1 or 2): ').strip()
        if choice == '1':
            role = 'Operator'
        elif choice == '2':
            role = 'Delivery_Agent'
        else:
            raise CommandError('Invalid choice. Please enter 1 or 2.')

        full_name = input('Full Name: ').strip()
        if not full_name:
            raise CommandError('Full Name is required.')

        email = input('Work Email: ').strip().lower()
        if not email:
            raise CommandError('Email is required.')
        if Users.objects.filter(email=email).exists():
            raise CommandError(f'A user with email "{email}" already exists.')

        phone_number = input('Phone Number: ').strip()
        if not phone_number:
            raise CommandError('Phone Number is required.')

        raw_password = input('Password (leave empty to auto-generate): ').strip()
        if not raw_password:
            alphabet = string.ascii_letters + string.digits
            raw_password = ''.join(secrets.choice(alphabet) for _ in range(10))

        staff = Users.objects.create(
            full_name=full_name,
            email=email,
            phone_number=phone_number,
            role=role,
            password_hash=make_password(raw_password),
        )

        self.stdout.write(self.style.SUCCESS('\n✔ Staff account created successfully!'))
        self.stdout.write('-----------------------------------------')
        self.stdout.write(f'Staff ID : #EMP-{staff.user_id}')
        self.stdout.write(f'Name     : {staff.full_name}')
        self.stdout.write(f'Role     : {staff.role}')
        self.stdout.write(f'Email    : {staff.email}')
        self.stdout.write(f'Password : {raw_password}')
        self.stdout.write('-----------------------------------------\n')