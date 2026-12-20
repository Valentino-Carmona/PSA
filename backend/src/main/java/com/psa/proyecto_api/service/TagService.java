package com.psa.proyecto_api.service;

import java.util.List;

public interface TagService {
    List<String> getAllTags();
    List<String> getProjectTags();
    List<String> getTaskTags();
}
