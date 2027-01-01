<?php

namespace App\Http\Controllers;

use App\Services\ResponseService;
use App\Services\VideoCallService;
use Illuminate\Http\Request;

class VideoCallController extends Controller
{
    public function index(Request $request)
    {
        return ResponseService::allItemsResponse(VideoCallService::listFor($request->user()));
    }

    // This method will plan a call in a consultation, or start one now
    public function store(Request $request, string $consultationId)
    {
        $data = $request->validate(['scheduled_at' => 'nullable|date']);

        return $this->respond($consultationId, VideoCallService::schedule($request->user(), $consultationId, $data['scheduled_at'] ?? null));
    }

    public function reschedule(Request $request, string $id)
    {
        $data = $request->validate(['scheduled_at' => 'required|date']);

        return $this->respond($id, VideoCallService::reschedule($request->user(), $id, $data['scheduled_at']));
    }

    public function complete(Request $request, string $id)
    {
        return $this->respond($id, VideoCallService::complete($request->user(), $id));
    }

    public function cancel(Request $request, string $id)
    {
        return $this->respond($id, VideoCallService::cancel($request->user(), $id));
    }

    private function respond(string $id, $result)
    {
        if ( $result === null ) return ResponseService::itemNotFoundResponse('Call', $id);

        return ResponseService::singleItemsResponse($result);
    }
}
