package com.salutia.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.salutia.domain.ClientRecurrent;

public interface ClientRecurrentRepository extends JpaRepository<ClientRecurrent, Long> {

    List<ClientRecurrent> findByClientIdOrderByStartAtAsc(Long clientId);
}
