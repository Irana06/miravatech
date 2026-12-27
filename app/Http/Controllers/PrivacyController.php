<?php

namespace App\Http\Controllers;

use App\Content\SiteContent;
use Inertia\Inertia;
use Inertia\Response;

class PrivacyController extends Controller
{
    public function __invoke(SiteContent $content): Response
    {
        return Inertia::render('public/privacy', ['content' => ['privacy' => $content->get('privacy')]]);
    }
}
