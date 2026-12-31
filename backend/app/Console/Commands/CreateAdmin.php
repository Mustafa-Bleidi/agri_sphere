<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

/** The only way to get a first admin: nobody can sign up as one. */
class CreateAdmin extends Command
{
    protected $signature = 'admin:create {email} {--name=Admin}';

    protected $description = 'Create an administrator account';

    public function handle(): int
    {
        $data = [
            'email' => $this->argument('email'),
            'password' => $this->secret('Password (at least 12 characters)'),
        ];

        $validator = Validator::make($data, [
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:12',
        ]);

        if ( $validator->fails() ) {
            foreach ( $validator->errors()->all() as $error ) $this->error($error);

            return self::FAILURE;
        }

        $user = new User();
        $user->username = $this->option('name');
        $user->email = $data['email'];
        $user->password = Hash::make($data['password']);
        $user->save();
        $user->syncRoles('superadmin');

        $this->info("Created the administrator {$user->email}.");

        return self::SUCCESS;
    }
}
