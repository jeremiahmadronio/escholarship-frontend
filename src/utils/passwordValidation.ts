export interface PasswordRuleResult {
  key: string;
  label: string;
  passed: boolean;
}

export function evaluatePassword(password: string): PasswordRuleResult[] {
  return [
    { key: 'length', label: '8+ chars', passed: password.length >= 8 },
    { key: 'upper', label: 'A-Z', passed: /[A-Z]/.test(password) },
    { key: 'lower', label: 'a-z', passed: /[a-z]/.test(password) },
    { key: 'number', label: '0-9', passed: /[0-9]/.test(password) },
    {
      key: 'special',
      label: 'Symbol',
      passed: /[^A-Za-z0-9]/.test(password),
    },
  ];
}

export function isStrongPassword(password: string): boolean {
  return evaluatePassword(password).every((rule) => rule.passed);
}

export const STRONG_PASSWORD_ERROR =
  'Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.';
