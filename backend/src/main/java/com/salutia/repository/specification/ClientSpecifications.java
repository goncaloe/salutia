package com.salutia.repository.specification;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import com.salutia.domain.Client;
import com.salutia.domain.ClientPerson;

import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;

public final class ClientSpecifications {

    private ClientSpecifications() {
    }

    public static Specification<Client> withSearchAndStatus(String search, List<Short> statusCodes) {
        return (root, query, cb) -> {
            boolean isCountQuery = Long.class == query.getResultType() || long.class == query.getResultType();

            if (!isCountQuery) {
                root.fetch("card", JoinType.LEFT);
            }

            List<Predicate> predicates = new ArrayList<>();

            if (StringUtils.hasText(search)) {
                String pattern = "%" + search.toLowerCase() + "%";

                Subquery<Long> mainPersonMatch = query.subquery(Long.class);
                Root<ClientPerson> person = mainPersonMatch.from(ClientPerson.class);
                mainPersonMatch.select(person.get("id"));
                mainPersonMatch.where(cb.and(
                        cb.equal(person.get("clientId"), root.get("id")),
                        cb.isTrue(person.get("main")),
                        cb.or(
                                cb.like(cb.lower(person.get("name")), pattern),
                                cb.like(cb.lower(person.get("email")), pattern),
                                cb.like(cb.lower(person.get("nif")), pattern))));

                predicates.add(cb.or(
                        cb.exists(mainPersonMatch),
                        cb.like(root.get("id").as(String.class), "%" + search + "%")));
            }

            if (statusCodes != null && !statusCodes.isEmpty()) {
                predicates.add(root.get("status").in(statusCodes));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
