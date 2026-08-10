package com.salutia.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.salutia.domain.ClientPerson;

public interface PersonRepository extends JpaRepository<ClientPerson, Long> {

    List<ClientPerson> findByClientIdOrderByMainDescIdAsc(Long clientId);

    List<ClientPerson> findByClientIdInAndMainTrue(List<Long> clientIds);

    int countByClientId(Long clientId);

    int countByClientIdAndPayingTrueAndStatus(Long clientId, Short status);
}
