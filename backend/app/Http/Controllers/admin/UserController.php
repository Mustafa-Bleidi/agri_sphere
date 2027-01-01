<?php

namespace App\Http\Controllers\admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\user\StoreUserRequest;
use App\Http\Requests\user\UpdateUserRequest;
use App\Models\User;
use App\Services\ResponseService;
use App\Services\UserService;
use Illuminate\Http\Request;

class UserController extends Controller
{
    private $itemName = "User";

    // This method will return all users
    public function index() {
        $users = UserService::showAllUsers();

        return ResponseService::allItemsResponse($users);
    }

    // This method will store a single user in DB
    public function store(StoreUserRequest $request) {
        if ( $denied = $this->denyRoles($request) ) return $denied;

        $user = UserService::storeUser($request);

        $user->syncRoles($request->roles ?? []);

        return ResponseService::successInsertItemResponse($this->itemName, $user);
    }

    // This method will return a single user with specific ID
    public function show(string $id) {
        $user = User::find($id);

        if ( $user == null ) return ResponseService::itemNotFoundResponse($this->itemName, $id);

        return ResponseService::singleItemsResponse($user);
    }

    // This method will update a single user with specific ID
    public function update(UpdateUserRequest $request, string $id) {
        if ( $denied = $this->denyRoles($request) ?? $this->denyUser($request, $id) ) return $denied;

        $user = UserService::updateUserById($request, $id);

        if ( $user == null ) return ResponseService::itemNotFoundResponse($this->itemName, $id);

        return ResponseService::successUpdateItemResponse($this->itemName, $id, $user->load('roles'));
    }

    // This method will delete a single user with specific ID
    public function destroy(Request $request, string $id) {
        if ( $denied = $this->denyUser($request, $id) ) return $denied;

        $user = UserService::deleteUserById($id);

        if ( $user == null ) return ResponseService::itemNotFoundResponse($this->itemName, $id);

        return ResponseService::successDeleteItemResponse($this->itemName, $id);
    }

    // This method will block a user from logging in, or let them in again
    public function suspend(Request $request, string $id) {
        $data = $request->validate(['suspended' => 'required|boolean']);

        if ( $denied = $this->denyUser($request, $id) ) return $denied;

        $user = UserService::setSuspended($id, $data['suspended']);

        if ( $user == null ) return ResponseService::itemNotFoundResponse($this->itemName, $id);

        return ResponseService::successUpdateItemResponse($this->itemName, $id, $user->load('roles'));
    }

    // Admins cannot lock themselves out, and only a superadmin manages other admins
    private function denyUser(Request $request, string $id) {
        if ( (string) $request->user()->user_id === $id ) return $this->deny('You cannot change your own account here.');

        $isAdmin = User::find($id)?->hasRole(['admin', 'superadmin']);

        if ( $isAdmin && !$request->user()->hasRole('superadmin') ) return $this->deny('Only a superadmin can manage administrators.');

        return null;
    }

    private function denyRoles(Request $request) {
        $request->validate(['roles' => 'nullable|array', 'roles.*' => 'string|exists:roles,name']);

        $grantsAdmin = array_intersect($request->roles ?? [], ['admin', 'superadmin']);

        if ( $grantsAdmin && !$request->user()->hasRole('superadmin') ) return $this->deny('Only a superadmin can appoint administrators.');

        return null;
    }

    private function deny(string $message) {
        return response()->json(['status' => 403, 'message' => $message], 403);
    }
}
