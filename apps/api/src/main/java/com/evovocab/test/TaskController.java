package com.evovocab.test;

import com.evovocab.shared.dto.responses.ApiResponse;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class TaskController {

    private final TaskService service;

    @GetMapping("/v1/tasks")
    public ApiResponse<List<Task>> getAll() {
        List<Task> task = service.findAll();
        return ApiResponse.success(task);
    }

    @PostMapping("/v1/tasks")
    public ApiResponse<Task> create(@Valid @RequestBody CreateTaskRequest request) {
        Task task = service.create(request);
        return ApiResponse.created(task, "Tạo task thành công");
    }

    @PutMapping("/v1/tasks/{id}")
    public ApiResponse<Task> update(@PathVariable Long id, @Valid @RequestBody UpdateTaskRequest request) {
        Task task = service.update(id, request);
        return ApiResponse.success(task, "Cập nhật task thành công");
    }

    @DeleteMapping("/v1/tasks/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        service.deleteById(id);
        return ApiResponse.success(null, "Xóa task thành công");
    }
}
