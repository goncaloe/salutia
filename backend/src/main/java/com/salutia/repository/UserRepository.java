package com.salutia.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.salutia.domain.User;

public interface UserRepository extends JpaRepository<User, Long> {
}
