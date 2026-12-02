<?php

use App\Http\Controllers\API\AppointmentController;
use App\Http\Controllers\API\AppointmentDocumentController;
use App\Http\Controllers\API\AuditLogController;
use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\BlogController;
use App\Http\Controllers\API\BookingReservationController;
use App\Http\Controllers\API\CalendlyWebhookController;
use App\Http\Controllers\API\ClientController;
use App\Http\Controllers\API\CMSController;
use App\Http\Controllers\API\ContentController;
use App\Http\Controllers\API\DashboardController;
use App\Http\Controllers\API\FaqController;
use App\Http\Controllers\API\InquiryController;
use App\Http\Controllers\API\IntegrationTestController;
use App\Http\Controllers\API\MailLogController;
use App\Http\Controllers\API\MailTemplateController;
use App\Http\Controllers\API\NotificationController;
use App\Http\Controllers\API\OrderController;
use App\Http\Controllers\API\ServiceController;
use App\Http\Controllers\API\SettingController;
use App\Http\Controllers\API\StripePaymentController;
use App\Http\Controllers\API\StripeWebhookController;
use App\Http\Controllers\API\TestimonialController;
use App\Http\Controllers\API\UserController;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Health check (no auth required)
Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'timestamp' => now()->toIso8601String(),
        'php' => PHP_VERSION,
        'laravel' => app()->version(),
    ]);
});

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1')->name('login');
Route::post('/login/verify-2fa', [AuthController::class, 'verify2FA'])->middleware('throttle:10,1');
Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:5,1');
Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:5,1');
Route::post('/verify-reset-code', [AuthController::class, 'verifyResetCode'])->middleware('throttle:10,1');
Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:5,1');

// Public Content
Route::get('/site-content', [ContentController::class, 'index']);
Route::get('/services', [ContentController::class, 'services']);
Route::get('/services/{id}', [ContentController::class, 'service']);
Route::get('/faqs', [ContentController::class, 'faqs']);
Route::get('/blog', [ContentController::class, 'blog']);
Route::get('/blog/{slug}', [ContentController::class, 'blogShow']);
Route::get('/settings', [SettingController::class, 'index']);
Route::get('/settings/{key}', [SettingController::class, 'getByKey']);
Route::post('/messages', [InquiryController::class, 'store'])->middleware('throttle:10,1');
Route::post('/transactions', [OrderController::class, 'store'])->middleware('throttle:10,1');
Route::post('/payments/create-checkout', [StripePaymentController::class, 'createCheckoutSession'])->middleware('throttle:10,1');
Route::get('/payments/status/{sessionId}', [StripePaymentController::class, 'status']);

Route::post('/appointments/{appointment}/documents', [AppointmentDocumentController::class, 'store'])
    ->middleware(['signed', 'throttle:10,1'])
    ->name('appointments.documents.upload');
Route::get('/appointments/{appointment}/documents', [AppointmentDocumentController::class, 'status'])
    ->middleware(['signed', 'throttle:30,1'])
    ->name('appointments.documents.status');

// Stripe webhook (called by Stripe servers, not by users)
Route::post('/webhooks/stripe', [StripeWebhookController::class, 'handle'])
    ->middleware('throttle:60,1')
    ->name('webhooks.stripe');

// Calendly webhook (called by Calendly servers when events are booked/cancelled)
Route::post('/webhooks/calendly', [CalendlyWebhookController::class, 'handle'])
    ->middleware('throttle:30,1')
    ->name('webhooks.calendly');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return response()->json(new UserResource($request->user()));
    });
    Route::put('/user', [AuthController::class, 'updateProfile']);
    Route::get('/user/bookings', [OrderController::class, 'userBookings']);
    Route::get('/user/bookings/{id}', [OrderController::class, 'showUserBooking']);
    Route::get('/user/bookings/{id}/document-upload-link', [OrderController::class, 'documentUploadLink']);
    Route::post('/bookings/reserve', [BookingReservationController::class, 'store'])->middleware('throttle:10,1');
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/change-password', [AuthController::class, 'changePassword']);

    // Admin endpoints
    Route::middleware(['admin', 'admin.audit'])->group(function () {
        // CMS Management
        Route::post('/cms/settings', [CMSController::class, 'updateSettings']);
        Route::post('/cms/upload', [CMSController::class, 'uploadFile']);
        Route::post('/cms/upload/metadata', [CMSController::class, 'fileMetadata']);
        Route::post('/cms/upload/position', [CMSController::class, 'updatePosition']);

        // Live Notification Management
        Route::get('/cms/notifications', [NotificationController::class, 'index']);
        Route::post('/cms/notifications/{id}/read', [NotificationController::class, 'read']);
        Route::post('/cms/notifications/read-all', [NotificationController::class, 'readAll']);

        Route::get('/cms/services', [ServiceController::class, 'index']);
        Route::post('/cms/services', [ServiceController::class, 'store']);
        Route::get('/cms/services/{id}', [ServiceController::class, 'show']);
        Route::put('/cms/services/{id}', [ServiceController::class, 'update']);
        Route::delete('/cms/services/{id}', [ServiceController::class, 'destroy']);

        Route::get('/cms/faqs', [FaqController::class, 'index']);
        Route::post('/cms/faqs', [FaqController::class, 'store']);
        Route::get('/cms/faqs/{id}', [FaqController::class, 'show']);
        Route::put('/cms/faqs/{id}', [FaqController::class, 'update']);
        Route::delete('/cms/faqs/{id}', [FaqController::class, 'destroy']);

        Route::get('/cms/testimonials', [TestimonialController::class, 'index']);
        Route::post('/cms/testimonials', [TestimonialController::class, 'store']);
        Route::get('/cms/testimonials/{id}', [TestimonialController::class, 'show']);
        Route::put('/cms/testimonials/{id}', [TestimonialController::class, 'update']);
        Route::delete('/cms/testimonials/{id}', [TestimonialController::class, 'destroy']);

        // Dashboard Analytics
        Route::get('/cms/dashboard', [DashboardController::class, 'index']);
        Route::get('/cms/clients', [ClientController::class, 'index']);
        Route::get('/cms/clients/{sourceType}/{sourceId}', [ClientController::class, 'show']);
        Route::get('/cms/audit-logs', [AuditLogController::class, 'index']);

        // Integration Testing
        Route::get('/cms/integrations', [IntegrationTestController::class, 'index']);
        Route::post('/cms/integrations/test/{key}', [IntegrationTestController::class, 'test']);
        Route::post('/cms/integrations/test-all', [IntegrationTestController::class, 'testAll']);
        Route::post('/cms/integrations/send-test-email', [IntegrationTestController::class, 'sendTestEmail']);

        // Email Template Management
        Route::get('/cms/mail-templates', [MailTemplateController::class, 'index']);
        Route::get('/cms/mail-templates/{key}', [MailTemplateController::class, 'show']);
        Route::put('/cms/mail-templates/{key}', [MailTemplateController::class, 'update']);
        Route::get('/cms/mail-templates/{key}/preview', [MailTemplateController::class, 'preview']);
        Route::post('/cms/mail-templates/{key}/reset', [MailTemplateController::class, 'reset']);

        // Blog Management
        Route::get('/cms/blog', [BlogController::class, 'index']);
        Route::post('/cms/blog', [BlogController::class, 'store']);
        Route::post('/cms/blog/link-preview', [BlogController::class, 'linkPreview'])->middleware('throttle:30,1');
        Route::get('/cms/blog/{id}', [BlogController::class, 'show']);
        Route::put('/cms/blog/{id}', [BlogController::class, 'update']);
        Route::delete('/cms/blog/{id}', [BlogController::class, 'destroy']);

        // Inquiry Management
        Route::get('/cms/inquiries', [InquiryController::class, 'index']);
        Route::get('/cms/inquiries/{id}', [InquiryController::class, 'show']);
        Route::post('/cms/inquiries/{id}/read', [InquiryController::class, 'markAsRead']);
        Route::delete('/cms/inquiries/{id}', [InquiryController::class, 'destroy']);

        // Order/Transaction Management
        Route::get('/cms/orders', [OrderController::class, 'index']);
        Route::post('/cms/orders/reconcile', [OrderController::class, 'reconcile']);
        Route::get('/cms/orders/{id}', [OrderController::class, 'show']);
        Route::put('/cms/orders/{id}/status', [OrderController::class, 'updateStatus']);

        // User Management CRUD
        Route::get('/cms/users', [UserController::class, 'index']);
        Route::post('/cms/users', [UserController::class, 'store']);
        Route::get('/cms/users/{id}', [UserController::class, 'show']);
        Route::put('/cms/users/{id}', [UserController::class, 'update']);
        Route::put('/cms/users/{id}/role', [UserController::class, 'updateRole']);
        Route::delete('/cms/users/{id}', [UserController::class, 'destroy']);

        // Appointment Management
        Route::get('/cms/appointments', [AppointmentController::class, 'index']);
        Route::get('/cms/appointments/{id}', [AppointmentController::class, 'show']);
        Route::put('/cms/appointments/{id}', [AppointmentController::class, 'update']);
        Route::delete('/cms/appointments/{id}', [AppointmentController::class, 'destroy']);
        Route::get('/cms/appointment-documents/{document}/download', [AppointmentDocumentController::class, 'download']);
        Route::delete('/cms/appointment-documents/{document}', [AppointmentDocumentController::class, 'destroy']);

        // Mail Log (read-only audit trail)
        Route::get('/cms/mail-logs', [MailLogController::class, 'index']);
        Route::get('/cms/mail-logs/{id}', [MailLogController::class, 'show']);

    });
});

// Public file download (files are in public storage, no auth needed for serving)
Route::get('/cms/upload/download', [CMSController::class, 'downloadFile']);
