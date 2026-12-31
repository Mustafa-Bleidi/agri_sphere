<?php

namespace App\Http\Controllers;

use App\Services\ConsultationService;
use App\Services\ResponseService;
use Illuminate\Http\Request;

class ConsultationController extends Controller
{
    public function index(Request $request)
    {
        return ResponseService::allItemsResponse(ConsultationService::listFor($request->user()));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'type' => 'required|in:question,pest',
            'topic' => 'required|string|max:150',
            'content' => 'required|string|max:3000',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:8192',
        ]);

        return ResponseService::singleItemsResponse(
            ConsultationService::create($request->user(), $data, $request->file('image'))
        );
    }

    public function accept(Request $request, string $id)
    {
        return $this->respond($id, ConsultationService::accept($request->user(), $id));
    }

    public function close(Request $request, string $id)
    {
        return $this->respond($id, ConsultationService::close($request->user(), $id));
    }

    public function review(Request $request, string $id)
    {
        $data = $request->validate([
            'rating' => 'required|integer|between:1,5',
            'comment' => 'nullable|string|max:1000',
        ]);

        return $this->respond($id, ConsultationService::review($request->user(), $id, $data['rating'], $data['comment'] ?? null));
    }

    public function messages(Request $request, string $id)
    {
        return $this->respond($id, ConsultationService::messages($request->user(), $id));
    }

    public function sendMessage(Request $request, string $id)
    {
        $data = $request->validate(['body' => 'required|string|max:3000']);

        return $this->respond($id, ConsultationService::sendMessage($request->user(), $id, $data['body']));
    }

    private function respond(string $id, $result)
    {
        if ( $result === null ) return ResponseService::itemNotFoundResponse('Consultation', $id);

        return ResponseService::singleItemsResponse($result);
    }
}
