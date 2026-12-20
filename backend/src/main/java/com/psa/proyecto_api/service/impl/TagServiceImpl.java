package com.psa.proyecto_api.service.impl;

import com.psa.proyecto_api.model.Tag;
import com.psa.proyecto_api.repository.TagRepository;
import com.psa.proyecto_api.service.TagService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TagServiceImpl implements TagService {

    private final TagRepository tagRepository;

    @Override
    public List<String> getAllTags() {
        return tagRepository.findAll()
                .stream()
                .map(Tag::getName)
                .toList();
    }

    @Override
    public List<String> getProjectTags() {
        return tagRepository.findDistinctProjectTags();
    }

    @Override
    public List<String> getTaskTags() {
        return tagRepository.findDistinctTaskTags();
    }
}
