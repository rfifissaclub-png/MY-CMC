<?php

namespace App\Http\Controllers;

use App\Http\Requests\TicketStoreRequest;
use App\Http\Requests\TicketMessageRequest;
use App\Http\Requests\TicketStatusRequest;
use App\Http\Resources\TicketResource;
use App\Models\Ticket;
use App\Services\TicketService;
use App\Traits\ApiResponse;
use Illuminate\Support\Facades\Cache;

class TicketController extends Controller
{
    use ApiResponse;

    public function __construct(private TicketService $ticketService)
    {
        $this->authorizeResource(Ticket::class, 'ticket');
    }

    public function index()
    {
        $this->authorize('viewAny', Ticket::class);

        $query = Ticket::query()->select([
            'id',
            'code',
            'subject',
            'description',
            'status',
            'priority',
            'sla_due_at',
            'created_by',
            'assigned_to',
            'created_at',
        ]);

        if (!request()->user()->hasRole('Admin')) {
            $query->where(function ($q) {
                $q->where('created_by', request()->user()->id)
                    ->orWhere('assigned_to', request()->user()->id);
            });
        }

        if ($status = request()->get('status')) {
            $query->where('status', $status);
        }

        if ($priority = request()->get('priority')) {
            $query->where('priority', $priority);
        }

        if ($category = request()->get('category')) {
            $query->where('category', $category);
        }

        if ($search = trim((string) request()->get('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('code', 'ilike', "%{$search}%")
                    ->orWhere('subject', 'ilike', "%{$search}%");
            });
        }

        $sortBy = request()->get('sort_by', 'created_at');
        $sortDir = strtolower((string) request()->get('sort_dir', 'desc')) === 'asc' ? 'asc' : 'desc';
        if (in_array($sortBy, ['code', 'created_at', 'priority', 'status'], true)) {
            $query->orderBy($sortBy, $sortDir);
        }

        $perPage = min(max((int) request()->get('per_page', 15), 1), 100);
        $simple = request()->boolean('simple');
        $user = request()->user();
        $rolesHash = md5(implode('|', $user->roles->pluck('name')->all()));
        $queryKey = md5(http_build_query([
            'status' => $status,
            'priority' => $priority,
            'category' => $category,
            'search' => $search,
            'sort_by' => $sortBy,
            'sort_dir' => $sortDir,
            'per_page' => $perPage,
            'simple' => $simple ? 1 : 0,
        ]));
        $cacheKey = "tickets:index:{$user->id}:{$rolesHash}:{$queryKey}";

        $paginator = Cache::tags(['tickets'])->remember($cacheKey, 20, function () use ($query, $simple, $perPage) {
            return $simple ? $query->simplePaginate($perPage) : $query->paginate($perPage);
        });

        return $this->success(TicketResource::collection($paginator));
    }

    public function store(TicketStoreRequest $request)
    {
        $ticket = $this->ticketService->store($request->validated(), $request->user());
        return $this->success(new TicketResource($ticket), 'Created', 201);
    }

    public function show(Ticket $ticket)
    {
        return $this->success(new TicketResource($ticket->load('messages.user:id,name')));
    }

    public function update(TicketStoreRequest $request, Ticket $ticket)
    {
        $ticket = $this->ticketService->update($ticket, $request->validated());
        return $this->success(new TicketResource($ticket), 'Updated');
    }

    public function destroy(Ticket $ticket)
    {
        $ticket->delete();
        return $this->success(null, 'Deleted');
    }

    public function assign(Ticket $ticket)
    {
        $ticket = $this->ticketService->assign($ticket, request()->validate(['assigned_to' => 'required|exists:users,id']));
        return $this->success(new TicketResource($ticket), 'Assigned');
    }

    public function message(TicketMessageRequest $request, Ticket $ticket)
    {
        $msg = $this->ticketService->message($ticket, $request->validated(), $request->user());
        return $this->success($msg, 'Message added');
    }

    public function status(TicketStatusRequest $request, Ticket $ticket)
    {
        $ticket = $this->ticketService->changeStatus($ticket, $request->validated(), $request->user());
        return $this->success(new TicketResource($ticket), 'Status updated');
    }
}
