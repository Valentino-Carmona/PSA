package com.psa.proyecto_api.controller;

import com.psa.proyecto_api.service.TagService;
import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = TagController.class, excludeAutoConfiguration = {SecurityAutoConfiguration.class})
class TagControllerTest extends BaseWebTest {

    @MockitoBean
    private TagService tagService;

    @Test
    void getAllTags_ReturnsTagList() throws Exception {
        when(tagService.getAllTags()).thenReturn(List.of("backend", "frontend"));

        mockMvc.perform(get("/api/v1/tags"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]").value("backend"))
                .andExpect(jsonPath("$[1]").value("frontend"));
    }

    @Test
    void getProjectTags_ReturnsProjectTagList() throws Exception {
        when(tagService.getProjectTags()).thenReturn(List.of("java"));

        mockMvc.perform(get("/api/v1/tags/projects"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]").value("java"));
    }

    @Test
    void getTaskTags_ReturnsTaskTagList() throws Exception {
        when(tagService.getTaskTags()).thenReturn(List.of("bug"));

        mockMvc.perform(get("/api/v1/tags/tasks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]").value("bug"));
    }
}
