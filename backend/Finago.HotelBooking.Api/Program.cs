using System.Text;
using System.Text.Json.Serialization;
using Finago.HotelBooking.Api.Configuration;
using Finago.HotelBooking.Api.Data;
using Finago.HotelBooking.Api.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("frontend", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173")
            .AllowAnyMethod()
            .AllowAnyHeader();
    });
});

builder.Services
    .AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<AppDbContext>(options =>
{
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection"));
});

var staffAuthSection = builder.Configuration.GetSection(StaffAuthOptions.SectionName);
builder.Services.Configure<StaffAuthOptions>(staffAuthSection);

var staffAuthOptions = staffAuthSection.Get<StaffAuthOptions>() ?? new StaffAuthOptions();
if (string.IsNullOrWhiteSpace(staffAuthOptions.JwtKey) || staffAuthOptions.JwtKey.Length < 32)
{
    throw new InvalidOperationException(
        $"Configuration '{StaffAuthOptions.SectionName}:JwtKey' must be set to at least 32 characters.");
}

var staffSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(staffAuthOptions.JwtKey));

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = staffAuthOptions.Issuer,
            ValidAudience = staffAuthOptions.Audience,
            IssuerSigningKey = staffSigningKey,
            ClockSkew = TimeSpan.FromMinutes(1)
        };
    });

builder.Services.AddAuthorization();
builder.Services.AddScoped<IBookingService, BookingService>();
builder.Services.AddScoped<IStaffAuthService, StaffAuthService>();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await dbContext.Database.MigrateAsync();
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("frontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
