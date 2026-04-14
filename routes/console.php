<?php

use Illuminate\Support\Facades\Schedule;
use App\Console\Commands\RetentionPrune;

Schedule::command('alerts:scan')->hourly();
Schedule::command('tickets:sla-scan')->hourly();
Schedule::command('retention:prune')->daily();
