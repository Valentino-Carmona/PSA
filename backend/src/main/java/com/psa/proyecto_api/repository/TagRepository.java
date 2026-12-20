package com.psa.proyecto_api.repository;

import com.psa.proyecto_api.model.Tag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

@Repository
public interface TagRepository extends JpaRepository<Tag, Long> {
    Optional<Tag> findByName(String name);

    @Query("SELECT DISTINCT t.name FROM Project p JOIN p.tags t")
    List<String> findDistinctProjectTags();

    @Query("SELECT DISTINCT t.name FROM Task tsk JOIN tsk.tags t")
    List<String> findDistinctTaskTags();
}
