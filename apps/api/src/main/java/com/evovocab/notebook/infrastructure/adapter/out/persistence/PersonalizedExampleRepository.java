package com.evovocab.notebook.infrastructure.adapter.out.persistence;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PersonalizedExampleRepository extends JpaRepository<PersonalizedExampleEntity, UUID> {}
