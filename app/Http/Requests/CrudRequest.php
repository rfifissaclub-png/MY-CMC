<?php

namespace App\Http\Requests;

use App\Models\TeachingAssignment;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class CrudRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $name = $this->route()->getName();
        $rules = config('crud.rules');
        if (!$name || !isset($rules[$name])) {
            return [];
        }
        $result = $rules[$name];
        $id = null;
        foreach ($this->route()->parameters() as $param) {
            if (is_object($param) && property_exists($param, 'id')) {
                $id = $param->id;
                break;
            }
            if (is_numeric($param)) {
                $id = $param;
                break;
            }
        }
        if ($id) {
            $result = array_map(function ($rule) use ($id) {
                return str_replace('{id}', $id, $rule);
            }, $result);
        }
        return $result;
    }

    public function withValidator(Validator $validator): void
    {
        $name = $this->route()?->getName();

        if (!in_array($name, ['teaching-assignments.store', 'teaching-assignments.update'], true)) {
            return;
        }

        $validator->after(function (Validator $validator) {
            $trainerId = $this->input('trainer_id');
            $startDate = $this->input('start_date');
            $endDate = $this->input('end_date');

            if (!$trainerId || !$startDate || !$endDate) {
                return;
            }

            $query = TeachingAssignment::query()
                ->where('trainer_id', $trainerId)
                ->where('status', 'active')
                ->whereDate('start_date', '<=', $endDate)
                ->whereDate('end_date', '>=', $startDate);

            foreach ((array) $this->route()?->parameters() as $param) {
                if (is_object($param) && isset($param->id)) {
                    $query->where('id', '!=', (int) $param->id);
                    break;
                }

                if (is_numeric($param)) {
                    $query->where('id', '!=', (int) $param);
                    break;
                }
            }

            if ($query->exists()) {
                $validator->errors()->add('trainer_id', 'Trainer already has an active assignment in this period.');
            }
        });
    }
}
