<?php

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\LeadActivityController;
use App\Http\Controllers\Admin\LeadController;
use App\Http\Controllers\Admin\LeadProjectController;
use App\Http\Controllers\Admin\ProductCategoryController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\ProjectController;
use App\Http\Controllers\Admin\ProjectStatusUpdateController;
use App\Http\Controllers\Admin\QuotationController;
use App\Http\Controllers\Admin\QuotationSendController;
use App\Http\Controllers\Admin\ReviewController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'admin'])->group(function () {
    Route::get('admin', DashboardController::class)->name('dashboard');

    Route::prefix('admin')->name('admin.')->group(function () {
        Route::resource('categories', ProductCategoryController::class)->except('show');
        Route::resource('products', ProductController::class)->except('show');
        Route::resource('projects', ProjectController::class);
        Route::resource('leads', LeadController::class);
        Route::post('leads/{lead}/activity', LeadActivityController::class)->name('leads.activity');
        Route::post('leads/{lead}/project', LeadProjectController::class)->name('leads.project');
        Route::resource('leads.quotations', QuotationController::class)->shallow()->except('index', 'show');
        Route::get('quotations/{quotation}/pdf', [QuotationController::class, 'download'])->name('quotations.download');
        Route::post('quotations/{quotation}/send', QuotationSendController::class)->name('quotations.send');
        Route::resource('reviews', ReviewController::class)->only('index', 'update', 'destroy');
        Route::post('projects/{project}/status', ProjectStatusUpdateController::class)->name('projects.status');
    });
});
