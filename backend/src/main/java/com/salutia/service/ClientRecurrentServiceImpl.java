package com.salutia.service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.salutia.domain.ClientPayment;
import com.salutia.domain.ClientRecurrent;
import com.salutia.dto.ClientPaymentDto;
import com.salutia.dto.ClientRecurrentDto;
import com.salutia.repository.ClientPaymentRepository;
import com.salutia.repository.ClientRecurrentRepository;
import com.salutia.repository.ClientRepository;

@Service
public class ClientRecurrentServiceImpl implements ClientRecurrentService {

    private final ClientRepository clientRepository;
    private final ClientRecurrentRepository clientRecurrentRepository;
    private final ClientPaymentRepository clientPaymentRepository;

    public ClientRecurrentServiceImpl(ClientRepository clientRepository,
            ClientRecurrentRepository clientRecurrentRepository,
            ClientPaymentRepository clientPaymentRepository) {
        this.clientRepository = clientRepository;
        this.clientRecurrentRepository = clientRecurrentRepository;
        this.clientPaymentRepository = clientPaymentRepository;
    }

    @Override
    public List<ClientRecurrentDto> getRecurrents(Long clientId) {
        if (!clientRepository.existsById(clientId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente não encontrado");
        }

        List<ClientRecurrent> recurrents = clientRecurrentRepository.findByClientIdOrderByStartAtAsc(clientId);
        if (recurrents.isEmpty()) {
            return List.of();
        }

        List<Long> recurrentIds = recurrents.stream().map(ClientRecurrent::getId).toList();
        Map<Long, List<ClientPayment>> paymentsByRecurrentId = clientPaymentRepository
                .findByRecurrentIdInOrderByCreatedAtAsc(recurrentIds).stream()
                .collect(Collectors.groupingBy(ClientPayment::getRecurrentId));

        return recurrents.stream()
                .map(recurrent -> toRecurrentDto(recurrent,
                        paymentsByRecurrentId.getOrDefault(recurrent.getId(), List.of())))
                .toList();
    }

    private ClientRecurrentDto toRecurrentDto(ClientRecurrent recurrent, List<ClientPayment> payments) {
        return new ClientRecurrentDto(
                recurrent.getId(),
                recurrent.getInterval(),
                recurrent.getRecurrent(),
                recurrent.getActivation(),
                recurrent.getTotal(),
                recurrent.getPaid(),
                recurrent.getInvoiced(),
                recurrent.getCredit(),
                recurrent.getStartAt(),
                recurrent.isFirst(),
                payments.stream().map(this::toPaymentDto).toList());
    }

    private ClientPaymentDto toPaymentDto(ClientPayment payment) {
        return new ClientPaymentDto(
                payment.getId(),
                payment.getMethod(),
                payment.getAmount(),
                payment.getPaidAt(),
                payment.getCreatedAt(),
                payment.getError(),
                payment.getStatus());
    }
}
