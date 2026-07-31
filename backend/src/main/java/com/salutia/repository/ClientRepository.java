package com.salutia.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.salutia.domain.Client;

public interface ClientRepository extends JpaRepository<Client, Long> {
}
