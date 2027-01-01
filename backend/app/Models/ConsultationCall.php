<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ConsultationCall extends Model
{
    use HasFactory;

    protected $primaryKey = 'call_id';

    protected $fillable = [
        'consultation_id',
        'room',
        'scheduled_at',
        'status',
    ];

    protected $casts = [
        'scheduled_at' => 'datetime',
    ];

    public function consultation() : BelongsTo
    {
        return $this->belongsTo(Consultation::class, 'consultation_id', 'consultation_id');
    }

    // Anyone with this link can join, so only show it to the two participants
    public function getUrlAttribute(): string
    {
        return rtrim(config('services.jitsi.base_url'), '/').'/'.$this->room;
    }
}
