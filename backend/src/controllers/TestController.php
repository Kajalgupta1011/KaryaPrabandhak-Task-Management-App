<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Http\Request;

class TestController extends BaseController
{
    public function testValidation(): never
    {
        $data = Request::json();

        $validatedData = Request::validate(
            $data,
            ['title', 'description']
        );

        $this->success(
            'Request validation successful!',
            [
                'received_data' => $validatedData
            ]
        );
    }
}
