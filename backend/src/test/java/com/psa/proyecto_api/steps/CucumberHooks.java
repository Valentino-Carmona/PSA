package com.psa.proyecto_api.steps;

import com.psa.proyecto_api.repository.ProjectRepository;
import com.psa.proyecto_api.repository.TagRepository;
import com.psa.proyecto_api.repository.TaskRepository;
import io.cucumber.java.Before;
import org.springframework.beans.factory.annotation.Autowired;

public class CucumberHooks {

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private TagRepository tagRepository;

    @Before(order = 0)
    public void cleanDatabaseBeforeScenario() {
        taskRepository.deleteAll();
        projectRepository.deleteAll();
        tagRepository.deleteAll();
    }
}
