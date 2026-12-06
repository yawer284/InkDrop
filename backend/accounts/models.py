from django.db import models


class Users(models.Model):
    user_id = models.AutoField(db_column='User_ID', primary_key=True)
    email = models.CharField(db_column='Email', unique=True, max_length=255)
    full_name = models.CharField(db_column='Full_Name', max_length=150)
    password_hash = models.CharField(db_column='Password_Hash', max_length=255)
    phone_number = models.CharField(db_column='Phone_Number', max_length=20)
    role = models.CharField(db_column='Role', max_length=14)  # 'Customer', 'Operator', 'Delivery Agent'
    created_at = models.DateTimeField(db_column='Created_At', auto_now_add=True, blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'Users'

    @property
    def is_authenticated(self):
        return True

    def __str__(self):
        return f"{self.full_name} ({self.role})"