package com.example.usermanagement.service;

import com.example.usermanagement.exception.DuplicateEmailException;
import com.example.usermanagement.exception.ResourceNotFoundException;
import com.example.usermanagement.model.User;
import com.example.usermanagement.repository.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private static final String DUPLICATE_MESSAGE = "A user with this email already exists";

    private final UserRepository repository;

    public UserService(UserRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<User> getAll() {
        return repository.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }

    @Transactional(readOnly = true)
    public User getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id " + id));
    }

    @Transactional
    public User create(User input) {
        normalize(input);
        if (repository.existsByEmail(input.getEmail())) {
            throw new DuplicateEmailException(DUPLICATE_MESSAGE);
        }
        input.setId(null);
        return repository.save(input);
    }

    @Transactional
    public User update(Long id, User input) {
        User existing = getById(id);
        normalize(input);
        if (repository.existsByEmailAndIdNot(input.getEmail(), id)) {
            throw new DuplicateEmailException(DUPLICATE_MESSAGE);
        }
        existing.setName(input.getName());
        existing.setEmail(input.getEmail());
        existing.setPhone(input.getPhone());
        return repository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        User existing = getById(id);
        repository.delete(existing);
    }

    private void normalize(User user) {
        user.setName(user.getName().trim());
        user.setEmail(user.getEmail().trim().toLowerCase());
        user.setPhone(user.getPhone().trim());
    }
}
