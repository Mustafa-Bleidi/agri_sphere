<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Conversation extends Model
{
    use HasFactory;

    protected $primaryKey = 'conversation_id';

    protected $fillable = [
        'receiver_id',
        'sender_id'
    ];

    public function messages() 
    {
        return $this->hasMany(Message::class, 'conversation_id', 'conversation_id');
    }

    public function getReceiver() 
    {
        if ( $this->sender_id == auth()->id() ) {
            return User::firstWhere('user_id', $this->receiver_id);
        } else {
            return User::firstWhere('user_id', $this->sender_id);
        }
    }
}
