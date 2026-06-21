package com.utn.repository;

import com.utn.model.Categoria;

public class CategoriaRepository extends BaseRepository<Categoria> {

    public CategoriaRepository() {
        super(Categoria.class);
    }
}

/*
 hereda todo el CRUD de BaseRepository
* */