package com.psa.proyecto_api.controller;

import com.psa.proyecto_api.service.TagService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tags")
@RequiredArgsConstructor
public class TagController {

    private final TagService tagService;

    // GET /tags - Obtener todos los tags en la base de datos
    @GetMapping
    public ResponseEntity<List<String>> getAllTags() {
        return ResponseEntity.ok(tagService.getAllTags());
    }

    // GET /tags/projects - Obtener todos los tags asignados a proyectos
    @GetMapping("/projects")
    public ResponseEntity<List<String>> getProjectTags() {
        return ResponseEntity.ok(tagService.getProjectTags());
    }

    // GET /tags/tasks - Obtener todos los tags asignados a tareas
    @GetMapping("/tasks")
    public ResponseEntity<List<String>> getTaskTags() {
        return ResponseEntity.ok(tagService.getTaskTags());
    }
}
