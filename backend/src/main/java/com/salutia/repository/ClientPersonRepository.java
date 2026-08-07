package com.salutia.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.salutia.domain.ClientPerson;

public interface ClientPersonRepository extends JpaRepository<ClientPerson, Long> {

    List<ClientPerson> findByClientIdOrderByMainDescIdAsc(Long clientId);

    List<ClientPerson> findByClientIdInAndMainTrue(List<Long> clientIds);
}
