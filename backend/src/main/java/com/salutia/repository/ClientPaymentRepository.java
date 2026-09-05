package com.salutia.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.salutia.domain.ClientPayment;

public interface ClientPaymentRepository extends JpaRepository<ClientPayment, Long> {

    // Uma query para todas as parcelas do cliente; o agrupamento por recurrentId faz-se em
    // memória no service, para não fazer N+1 (uma query por recorrente).
    List<ClientPayment> findByRecurrentIdInOrderByCreatedAtAsc(Collection<Long> recurrentIds);
}
