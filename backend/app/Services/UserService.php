<?php

namespace App\Services;

use App\Http\Requests\user\StoreUserRequest;
use App\Http\Requests\user\UpdateUserRequest;
use App\Models\Address;
use App\Models\Consultation;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class UserService
{
    // This method will show all users
    public static function showAllUsers() {
        $users = User::with('roles:id,name')->orderByDesc('user_id')->get();

        return $users;
    }

    // This method will return complete user info
    public static function userInfo(Request $request) {

        $address = Address::where([
            'user_id' => $request->user()->user_id,
            'address_type' => 'user_address'
        ])
        ->first();

        if ( $address != null ) {
            $user = User::select(
                'users.username',
                'users.email',
                'users.first_name',
                'users.last_name',
                'users.phone_number',
                'users.image',
                'A.*',
            )
            ->join('addresses as A', 'users.user_id', '=', 'A.user_id')
            ->where([
                'users.user_id' => $request->user()->user_id,
                'A.address_type' => "user_address",
            ])
            ->get();
        }
        else {
            $user = User::with([
                'addresses' => function ($query) {
                    $query->where('address_type', 'user_address');
                }
            ])
            ->where([
                'user_id' => $request->user()->user_id,
            ])
            ->get();
        }

        return $user;
    }

    // This method will update complete user info
    public static function updateUserInfo(Request $request) {
        $userId = $request->user()->user_id;
        $user = User::find($userId);

        if ( $user == null ) return null;

        $user = UserService::saveUserInfo($request, $user);

        return $user;
    }

    // This method will store a single user in DB
    public static function storeUser(StoreUserRequest $request) {
        $data = $request->validated();

        $user = new User();

        $user->username = $data['username'];
        $user->email = $data['email'];
        $user->password = Hash::make($data['password']);
        $user->first_name = $request->first_name;
        $user->last_name = $request->last_name;
        $user->phone_number = $request->phone_number;

        $user->save();

        return $user;
    }

    // This method will update a single user with specific ID
    public static function updateUserById(UpdateUserRequest $request, string $id) {
        $user = User::find($id);

        if ( $user == null ) return null;

        $user = UserService::editUserInfo($request, $user);

        $user->syncRoles($request->roles ?? []);

        return $user;
    }
    
    // This method will delete a single user with specific ID
    public static function deleteUserById(string $id) {
        $user = User::find($id);

        if ( $user == null ) return null;

        // Deleting the user would also delete other people's orders and chats
        $hasHistory = $user->orders()->exists()
            || $user->relatedUserProducts()->exists()
            || Consultation::where('farmer_id', $id)->orWhere('engineer_id', $id)->exists();

        if ( $hasHistory ) {
            throw ValidationException::withMessages([
                'user' => 'This user has orders, products or consultations, so the account cannot be deleted. Suspend it instead.',
            ]);
        }

        $user->tokens()->delete();
        $user->delete();

        return $user;
    }

    // This method will suspend a user, which also signs them out everywhere
    public static function setSuspended(string $id, bool $suspended) {
        $user = User::find($id);

        if ( $user == null ) return null;

        $user->suspended_at = $suspended ? now() : null;
        $user->save();

        if ( $suspended ) $user->tokens()->delete();

        return $user;
    }

    // This method will validate update user requirement
    public static function validateUpdateUser($request) {
        $userRules = [
            'username' => 'sometimes|required|string',
            'email' => "sometimes|required|email|unique:users,email,". $request->user()->user_id.',user_id',
            'password' => "sometimes|required|same:password_confirmation|min:6", // 'password' => 'sometimes|required|confirmed|min:6',
            'password_confirmation' => "sometimes|required",
            'first_name' => 'nullable|string',
            'last_name' => 'nullable|string',
            'phone_number' => 'nullable|string|max:20',
        ];

        $validator = Validator::make($request->all(), $userRules);
        
        return $validator;
    }

    // ========================= Private Static Methods =========================

    private static function saveUserInfo(Request $request, User $user) {

        if (isset($request->username) && !empty($request->username)) {
            $user->username = $request->username;
        }
        
        if (isset($request->email) && !empty($request->email)) {
            $user->email = $request->email;
        }

        if (isset($request->password) && !empty($request->password)) {
            $user->password = Hash::make($request->password);
        }

        $user->first_name = $request->first_name;
        $user->last_name = $request->last_name;
        $user->phone_number = $request->phone_number;

        $user->save();

        return $user;
    }

    private static function editUserInfo(UpdateUserRequest $request, User $user) {
        $data = $request->validated();

        $user->username = $data['username'];
        $user->email = $data['email'];
        if (isset($data['password']) && !empty($data['password'])) {
            $user->password = Hash::make($data['password']);
        }
        $user->first_name = $request->first_name;
        $user->last_name = $request->last_name;
        $user->phone_number = $request->phone_number;

        $user->save();

        return $user;
    }
}
