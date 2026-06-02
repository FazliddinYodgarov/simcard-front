# CORS Konfiguratsiyasi

## Muammo
Frontend (localhost:5173 yoki production domain) dan backend API (https://customs-api.ung.uz) ga so'rov yuborilganda CORS (Cross-Origin Resource Sharing) xatosi yuzaga keladi.

## Yechim (Backend tarafda)

Backend API da quyidagi CORS headerlari qo'shilishi kerak:

### ASP.NET Core (C#)
```csharp
// Program.cs yoki Startup.cs
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("https://customs.ung.uz", "http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

app.UseCors("AllowFrontend");
```

### Kerakli Headers
Backend response da quyidagi headerlar bo'lishi kerak:
```
Access-Control-Allow-Origin: http://localhost:5173 (development) yoki https://customs.ung.uz (production)
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Allow-Credentials: true
```

## Tekshirish
Browser Developer Tools → Network → Headers qismida CORS headerlari ko'rinishi kerak.

## Eslatma
- Backend developer bilan gaplashing
- Frontend origin (`http://localhost:5173` va production URL) ni CORS whitelist ga qo'shishni so'rang
- CORS backend tarafda sozlanishi SHART
