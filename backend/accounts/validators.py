import re
from django.core.exceptions import ValidationError


class PasswordComplexityValidator:
    """Require at least one letter, one digit, and one special character."""

    def validate(self, password, user=None):
        if not re.search(r'[A-Za-z]', password):
            raise ValidationError(
                'Password must contain at least one alphabet character.',
                code='password_no_letter',
            )
        if not re.search(r'[0-9]', password):
            raise ValidationError(
                'Password must contain at least one number.',
                code='password_no_number',
            )
        if not re.search(r'[^A-Za-z0-9]', password):
            raise ValidationError(
                'Password must contain at least one special character.',
                code='password_no_special',
            )

    def get_help_text(self):
        return 'Your password must contain at least 8 characters, including letters, numbers, and special characters.'
