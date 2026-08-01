package com.salutia.repository.specification;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import com.salutia.domain.Client;
import com.salutia.domain.User;

import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;

public final class ClientSpecifications {

    private ClientSpecifications() {
    }

    public static Specification<Client> withSearchAndStatus(String search, List<Short> statusCodes) {
        return (root, query, cb) -> {
            boolean isCountQuery = Long.class == query.getResultType() || long.class == query.getResultType();

            Join<Client, User> user;
            if (isCountQuery) {
                user = root.join("user", JoinType.INNER);
            } else {
                root.fetch("card", JoinType.LEFT);
                // Hibernate's Fetch implementation also satisfies Join, so it can be reused as a predicate path
                @SuppressWarnings("unchecked")
                Join<Client, User> fetchedUser = (Join<Client, User>) (Object) root.fetch("user", JoinType.INNER);
                user = fetchedUser;
            }

            List<Predicate> predicates = new ArrayList<>();

            if (StringUtils.hasText(search)) {
                String pattern = "%" + search.toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(user.get("name")), pattern),
                        cb.like(cb.lower(user.get("email")), pattern),
                        cb.like(cb.lower(root.get("nif")), pattern),
                        cb.like(root.get("id").as(String.class), "%" + search + "%")));
            }

            if (statusCodes != null && !statusCodes.isEmpty()) {
                predicates.add(root.get("status").in(statusCodes));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
