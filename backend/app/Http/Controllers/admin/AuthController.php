<?php

namespace App\Http\Controllers\admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ResponseService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    public function authenticate(Request $request) {
        $validator = Validator::make($request -> all(), [
            'email' => 'required|email',
            'password' => 'required'
        ]);

        if ( $validator->fails() ) return ResponseService::faliedValidationResponse($validator);

        if ( Auth::attempt(['email' => $request->email, 'password' => $request->password]) ) {
            
            $user = User::find(Auth::user()->user_id);

            if ( $user->suspended_at ) {
                return response()->json([
                    'status' => 403,
                    'message' => 'This account is suspended. Contact support for help.',
                ], 403);
            }

            if ( $user->hasRole('admin') || $user->hasRole('superadmin') ) {
                
                $token = $user->createToken('token')->plainTextToken;

                return response()-> json([
                    'status' => 200,
                    'token' => $token,
                    'id' => $user->user_id,
                    'name' => $user->username
                ], 200);
                
            } else {
                return response()-> json([
                    'status' => 401,
                    'message' => 'You are not authorized to access admin panel.'
                ], 401);
            }
            
        } else {
            return response()-> json([
                'status' => 401,
                'message' => 'Either email/password is incorrect.'
            ], 401);
        }
    }
}
