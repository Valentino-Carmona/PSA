package com.psa.proyecto_api.service;

import com.psa.proyecto_api.model.Tag;
import com.psa.proyecto_api.repository.TagRepository;
import com.psa.proyecto_api.service.impl.TagServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TagServiceImplTest {

    @Mock
    private TagRepository tagRepository;

    @InjectMocks
    private TagServiceImpl tagService;

    @Test
    void getAllTags_ReturnsTagNames() {
        when(tagRepository.findAll()).thenReturn(List.of(new Tag("backend"), new Tag("urgent")));

        List<String> result = tagService.getAllTags();

        assertEquals(List.of("backend", "urgent"), result);
        verify(tagRepository).findAll();
    }

    @Test
    void getProjectTags_ReturnsDistinctProjectTags() {
        when(tagRepository.findDistinctProjectTags()).thenReturn(List.of("java", "spring"));

        List<String> result = tagService.getProjectTags();

        assertEquals(List.of("java", "spring"), result);
        verify(tagRepository).findDistinctProjectTags();
    }

    @Test
    void getTaskTags_ReturnsDistinctTaskTags() {
        when(tagRepository.findDistinctTaskTags()).thenReturn(List.of("bug", "ui"));

        List<String> result = tagService.getTaskTags();

        assertEquals(List.of("bug", "ui"), result);
        verify(tagRepository).findDistinctTaskTags();
    }
}
