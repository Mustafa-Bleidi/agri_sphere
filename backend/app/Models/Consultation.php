<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Consultation extends Model
{
    use HasFactory;

    protected $primaryKey = 'consultation_id';

    protected $fillable = [
        'farmer_id',
        'engineer_id',
        'conversation_id',
        'type',
        'topic',
        'content',
        'image',
        'status',
        'rating',
        'review_comment',
        'reviewed_at',
    ];

    protected $casts = [
        'reviewed_at' => 'datetime',
    ];

    public function farmer() : BelongsTo
    {
        return $this->belongsTo(User::class, 'farmer_id', 'user_id');
    }

    public function engineer() : BelongsTo
    {
        return $this->belongsTo(User::class, 'engineer_id', 'user_id');
    }

    public function messages() : HasMany
    {
        return $this->hasMany(Message::class, 'conversation_id', 'conversation_id');
    }
}
