using EmployeeLeaveM.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeLeaveM.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<User> Users { get; set; } = null!;
        public DbSet<Role> Roles { get; set; } = null!;
        public DbSet<Leave> Leaves { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<User>()
                .HasOne(u => u.Role)
                .WithMany(r => r.Users)
                .HasForeignKey(u => u.RoleId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<User>()
                .HasOne(u => u.Manager)
                .WithMany(m => m.Employees)
                .HasForeignKey(u => u.ManagerId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Role>()
                .HasIndex(r => r.Name)
                .IsUnique();

            modelBuilder.Entity<User>()
                .HasIndex(u => u.Username)
                .IsUnique();

            modelBuilder.Entity<Role>().HasData(
                new Role { Id = 1, Name = "Employee" },
                new Role { Id = 2, Name = "Manager" }
            );

            modelBuilder.Entity<User>().HasData(
                new User
                {
                    Id = 1,
                    Username = "manager1",
                    Password = "password",
                    FullName = "Manager One",
                    RoleId = 2
                },
                new User
                {
                    Id = 2,
                    Username = "manager2",
                    Password = "password",
                    FullName = "Manager Two",
                    RoleId = 2
                },
                new User
                {
                    Id = 3,
                    Username = "employee1",
                    Password = "password",
                    FullName = "Employee One",
                    RoleId = 1,
                    ManagerId = 1
                },
                new User
                {
                    Id = 4,
                    Username = "employee2",
                    Password = "password",
                    FullName = "Employee Two",
                    RoleId = 1,
                    ManagerId = 1
                },
                new User
                {
                    Id = 5,
                    Username = "employee3",
                    Password = "password",
                    FullName = "Employee Three",
                    RoleId = 1,
                    ManagerId = 1
                },
                new User
                {
                    Id = 6,
                    Username = "employee4",
                    Password = "password",
                    FullName = "Employee Four",
                    RoleId = 1,
                    ManagerId = 1
                },
                new User
                {
                    Id = 7,
                    Username = "employee5",
                    Password = "password",
                    FullName = "Employee Five",
                    RoleId = 1,
                    ManagerId = 1
                },
                new User
                {
                    Id = 8,
                    Username = "employee6",
                    Password = "password",
                    FullName = "Employee Six",
                    RoleId = 1,
                    ManagerId = 2
                },
                new User
                {
                    Id = 9,
                    Username = "employee7",
                    Password = "password",
                    FullName = "Employee Seven",
                    RoleId = 1,
                    ManagerId = 2
                },
                new User
                {
                    Id = 10,
                    Username = "employee8",
                    Password = "password",
                    FullName = "Employee Eight",
                    RoleId = 1,
                    ManagerId = 2
                },
                new User
                {
                    Id = 11,
                    Username = "employee9",
                    Password = "password",
                    FullName = "Employee Nine",
                    RoleId = 1,
                    ManagerId = 2
                },
                new User
                {
                    Id = 12,
                    Username = "employee10",
                    Password = "password",
                    FullName = "Employee Ten",
                    RoleId = 1,
                    ManagerId = 2
                }
            );

            modelBuilder.Entity<Leave>(eb =>
            {
                eb.Property(e => e.StartDate).HasColumnType("date");
                eb.Property(e => e.EndDate).HasColumnType("date");
                eb.Property(e => e.ApprovedOn).HasColumnType("datetime2");
                eb.Property(e => e.RejectedOn).HasColumnType("datetime2");

                eb.HasIndex(e => new
                {
                    e.UserId,
                    e.StartDate,
                    e.EndDate
                });
            });
        }
    }
}