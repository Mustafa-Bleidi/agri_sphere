<?php

namespace App\Services;

use App\Models\Consultation;
use App\Models\ConsultationCall;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Video calls that an engineer plans in a consultation. The call itself runs on
 * Jitsi Meet: this only keeps the time and the room, and tells the farmer.
 */
class VideoCallService
{
    // Upcoming and past calls of a farmer or engineer, by time
    public static function listFor(User $user)
    {
        return ConsultationCall::with(['consultation.farmer', 'consultation.engineer'])
            ->where('status', '!=', 'cancelled')
            ->whereHas('consultation', fn ($query) => $query
                ->where('farmer_id', $user->user_id)
                ->orWhere('engineer_id', $user->user_id))
            ->orderBy('scheduled_at')
            ->get()
            ->map(fn ($call) => self::present($call));
    }

    // Without a time, the call starts now
    public static function schedule(User $engineer, string $consultationId, ?string $time)
    {
        return DB::transaction(function () use ($engineer, $consultationId, $time) {
            $consultation = Consultation::where('engineer_id', $engineer->user_id)->lockForUpdate()->find($consultationId);

            if ( $consultation == null ) return null;

            if ( $consultation->status != 'active' ) self::fail('This consultation is closed, so you cannot plan a call.');

            if ( $consultation->nextCall()->exists() ) self::fail('This consultation already has a planned call. Reschedule that one instead.');

            $call = ConsultationCall::create([
                'consultation_id' => $consultation->consultation_id,
                'room' => 'AgriSphere-'.Str::random(24),
                'scheduled_at' => self::parseTime($time),
                'status' => 'scheduled',
            ]);

            ConsultationService::sendMessage($engineer, $consultationId, $time
                ? 'I planned a video call. The time and the link to join are in this consultation.'
                : 'I am starting a video call now. The link to join is in this consultation.');

            return self::present($call);
        });
    }

    public static function reschedule(User $engineer, string $id, string $time)
    {
        return self::change($engineer, $id, ['scheduled_at' => self::parseTime($time)], 'I moved our video call to a new time.');
    }

    public static function complete(User $engineer, string $id)
    {
        return self::change($engineer, $id, ['status' => 'completed']);
    }

    public static function cancel(User $engineer, string $id)
    {
        return self::change($engineer, $id, ['status' => 'cancelled'], 'I cancelled our video call.');
    }

    public static function present(ConsultationCall $call): array
    {
        return [
            'call_id' => $call->call_id,
            'consultation_id' => $call->consultation_id,
            'topic' => $call->consultation->topic,
            'farmer' => $call->consultation->farmer?->display_name,
            'engineer' => $call->consultation->engineer?->display_name,
            'scheduled_at' => $call->scheduled_at,
            'status' => $call->status,
            'url' => $call->status == 'scheduled' ? $call->url : null,
        ];
    }


    // ========================= Private Static Methods =========================

    private static function change(User $engineer, string $id, array $changes, ?string $message = null)
    {
        return DB::transaction(function () use ($engineer, $id, $changes, $message) {
            $call = ConsultationCall::whereHas('consultation', fn ($query) => $query->where('engineer_id', $engineer->user_id))
                ->lockForUpdate()
                ->find($id);

            if ( $call == null ) return null;

            if ( $call->status != 'scheduled' ) self::fail('This call is already finished or cancelled.');

            $call->update($changes);

            if ( $message ) ConsultationService::sendMessage($engineer, $call->consultation_id, $message);

            return self::present($call);
        });
    }

    // Times arrive with their offset and are stored in UTC
    private static function parseTime(?string $time): Carbon
    {
        $time = $time ? Carbon::parse($time)->utc() : Carbon::now();

        if ( $time->lt(Carbon::now()->subMinutes(5)) ) self::fail('Choose a time in the future.');

        return $time;
    }

    private static function fail(string $message)
    {
        throw ValidationException::withMessages(['scheduled_at' => $message]);
    }
}
