<?php

namespace App\Services;

use App\Models\Consultation;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;

/**
 * A farmer's request goes to all engineers. The first one to accept it gets the
 * consultation, and the two talk in a conversation until one of them closes it.
 */
class ConsultationService
{
    private const IMAGE_FOLDER = 'uploads/consultations';

    // Farmers see their own requests, engineers the open ones and those they accepted
    public static function listFor(User $user)
    {
        return Consultation::query()
            ->with(['farmer', 'engineer', 'nextCall'])
            ->withCount(['messages as unread_count' => fn ($query) => $query
                ->where('receiver_id', $user->user_id)
                ->whereNull('read_at')])
            ->when(
                $user->hasRole('engineer'),
                fn ($query) => $query->where(fn ($query) => $query
                    ->where('engineer_id', $user->user_id)
                    ->orWhere(fn ($query) => $query->where('status', 'pending')->whereNull('engineer_id'))),
                fn ($query) => $query->where('farmer_id', $user->user_id),
            )
            ->orderByDesc('consultation_id')
            ->get()
            ->map(fn ($consultation) => self::present($consultation));
    }

    public static function create(User $farmer, array $data, ?UploadedFile $image)
    {
        $consultation = Consultation::create([
            'farmer_id' => $farmer->user_id,
            'type' => $data['type'],
            'topic' => $data['topic'],
            'content' => $data['content'],
            'image' => $image ? self::storeImage($image) : null,
            'status' => 'pending',
        ]);

        return self::present($consultation);
    }

    public static function accept(User $engineer, string $id)
    {
        return DB::transaction(function () use ($engineer, $id) {
            $consultation = Consultation::lockForUpdate()->find($id);

            if ( $consultation == null ) return null;

            if ( $consultation->status != 'pending' ) {
                throw ValidationException::withMessages([
                    'status' => 'This request is no longer open. Another engineer accepted it, or the farmer withdrew it.',
                ]);
            }

            $conversation = Conversation::create([
                'sender_id' => $consultation->farmer_id,
                'receiver_id' => $engineer->user_id,
            ]);

            $consultation->update([
                'engineer_id' => $engineer->user_id,
                'conversation_id' => $conversation->conversation_id,
                'status' => 'active',
            ]);

            return self::present($consultation);
        });
    }

    // Either side can end a consultation. A farmer can also withdraw an open request.
    public static function close(User $user, string $id)
    {
        $consultation = self::findFor($user, $id);

        if ( $consultation == null ) return null;

        DB::transaction(function () use ($consultation) {
            $consultation->nextCall()->update(['status' => 'cancelled']);
            $consultation->update(['status' => 'closed']);
        });

        return self::present($consultation);
    }

    public static function review(User $farmer, string $id, int $rating, ?string $comment)
    {
        $consultation = Consultation::where('farmer_id', $farmer->user_id)->find($id);

        if ( $consultation == null ) return null;

        if ( $consultation->status != 'closed' || $consultation->engineer_id == null ) {
            throw ValidationException::withMessages([
                'rating' => 'You can rate a consultation once it is finished.',
            ]);
        }

        $consultation->update(['rating' => $rating, 'review_comment' => $comment, 'reviewed_at' => now()]);

        return self::present($consultation);
    }

    // Returns the messages and marks the ones sent to this user as read
    public static function messages(User $user, string $id)
    {
        $consultation = self::findFor($user, $id);

        if ( $consultation == null ) return null;

        $messages = $consultation->messages()->orderBy('message_id')->get();

        $consultation->messages()
            ->where('receiver_id', $user->user_id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return $messages->map(fn ($message) => self::presentMessage($message, $user));
    }

    public static function sendMessage(User $user, string $id, string $body)
    {
        $consultation = self::findFor($user, $id);

        if ( $consultation == null ) return null;

        if ( $consultation->status != 'active' ) {
            throw ValidationException::withMessages(['body' => 'This consultation is closed, so you cannot send messages.']);
        }

        $isFarmer = $consultation->farmer_id == $user->user_id;

        $message = Message::create([
            'conversation_id' => $consultation->conversation_id,
            'sender_id' => $user->user_id,
            'receiver_id' => $isFarmer ? $consultation->engineer_id : $consultation->farmer_id,
            'body' => $body,
        ]);

        return self::presentMessage($message, $user);
    }


    // ========================= Private Static Methods =========================

    // Only the farmer and the engineer of a consultation can open it
    private static function findFor(User $user, string $id): ?Consultation
    {
        return Consultation::where(fn ($query) => $query
            ->where('farmer_id', $user->user_id)
            ->orWhere('engineer_id', $user->user_id))
            ->find($id);
    }

    private static function storeImage(UploadedFile $file): string
    {
        // The name is not guessable, because the folder is public
        $name = Str::random(32).'.'.$file->extension();

        File::ensureDirectoryExists(public_path(self::IMAGE_FOLDER));
        (new ImageManager(Driver::class))
            ->read($file->getPathName())
            ->scaleDown(1200)
            ->save(public_path(self::IMAGE_FOLDER.'/'.$name));

        return $name;
    }

    private static function present(Consultation $consultation): array
    {
        return [
            'consultation_id' => $consultation->consultation_id,
            'type' => $consultation->type,
            'topic' => $consultation->topic,
            'content' => $consultation->content,
            'image_url' => $consultation->image ? asset(self::IMAGE_FOLDER.'/'.$consultation->image) : null,
            'status' => $consultation->status,
            'farmer' => self::nameOf($consultation->farmer),
            'engineer' => self::nameOf($consultation->engineer),
            'call' => $consultation->nextCall ? ['scheduled_at' => $consultation->nextCall->scheduled_at, 'url' => $consultation->nextCall->url] : null,
            'unread_count' => (int) $consultation->unread_count,
            'rating' => $consultation->rating,
            'review_comment' => $consultation->review_comment,
            'created_at' => $consultation->created_at,
        ];
    }

    private static function presentMessage(Message $message, User $user): array
    {
        return [
            'message_id' => $message->message_id,
            'body' => $message->body,
            'mine' => $message->sender_id == $user->user_id,
            'created_at' => $message->created_at,
        ];
    }

    private static function nameOf(?User $user): ?string
    {
        return $user?->display_name;
    }
}
