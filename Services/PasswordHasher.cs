using System;
using System.Security.Cryptography;

namespace EmployeeLeaveM.Services
{
  
    public static class PasswordHasher
    {
        private const int SaltSize = 16; // 128 bit
        private const int KeySize = 32; // 256 bit
        private const int Iterations = 100_000;

        public static string Hash(string password)
        {
            if (password == null) throw new ArgumentNullException(nameof(password));

            using var rng = RandomNumberGenerator.Create();
            var salt = new byte[SaltSize];
            rng.GetBytes(salt);

            var hash = Rfc2898DeriveBytes.Pbkdf2(password, salt, Iterations, HashAlgorithmName.SHA256, KeySize);

            return $"{Iterations}.{Convert.ToBase64String(salt)}.{Convert.ToBase64String(hash)}";
        }

        public static bool Verify(string password, string hashed)
        {
            if (password == null) throw new ArgumentNullException(nameof(password));
            if (hashed == null) throw new ArgumentNullException(nameof(hashed));

            var parts = hashed.Split('.', 3);
            if (parts.Length != 3) throw new FormatException("Unexpected hash format");

            if (!int.TryParse(parts[0], out var iterations)) throw new FormatException("Invalid iteration count");

            var salt = Convert.FromBase64String(parts[1]);
            var hash = Convert.FromBase64String(parts[2]);

            var computed = Rfc2898DeriveBytes.Pbkdf2(password, salt, iterations, HashAlgorithmName.SHA256, hash.Length);

            return CryptographicOperations.FixedTimeEquals(computed, hash);
        }
    }
}
