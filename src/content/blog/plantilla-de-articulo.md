---
title: Plantilla de artículo
description: Borrador de referencia con todos los elementos que admite el blog. Cópialo para empezar un artículo nuevo y bórralo cuando ya no lo necesites.
pubDate: 2026-12-05
tags: [plantilla, markdown]
draft: true
mascot: pacman
---

Este archivo es un **borrador**: aparece con `pnpm dev`, pero nunca en el sitio publicado. Sirve como plantilla y como muestra de cómo se ven los elementos del blog. El nombre del archivo es la URL del artículo: `plantilla-de-articulo.md` se publica en `/blog/plantilla-de-articulo/`.

## Front matter

Cada artículo empieza con estos campos. Los obligatorios son `title`, `description` y `pubDate`; el resto es opcional.

| Campo         | Tipo                 | Uso                                                       |
| :------------ | :------------------- | :-------------------------------------------------------- |
| `title`       | texto                | Título del artículo (máximo 120 caracteres)               |
| `description` | texto                | Extracto del listado y descripción para buscadores        |
| `pubDate`     | fecha `AAAA-MM-DD`   | Fecha de publicación                                      |
| `updatedDate` | fecha `AAAA-MM-DD`   | Última actualización importante                           |
| `tags`        | lista                | Etiquetas, en minúsculas                                  |
| `draft`       | `true` / `false`     | `true` lo oculta en producción                            |
| `cover`       | `src` y `alt`        | Imagen de portada, relativa al archivo del artículo       |
| `mascot`      | `pacman` / `penguin` | Mascota ASCII junto al título; opcional                   |

## Texto y enlaces

Los párrafos se separan con una línea en blanco. Los [enlaces](https://docs.astro.build/es/guides/content-collections/) se distinguen del texto y el `código en línea` usa la fuente monoespaciada.

> Las citas sirven para destacar una idea o un fragmento de otra fuente.

### Listas

- Una lista sin orden.
- Con varios elementos.
  - Y un nivel anidado.

1. Una lista numerada.
2. Para pasos que siguen un orden.

## Código

Los bloques de código se resaltan con los temas Gruvbox claro y oscuro, y se desplazan en horizontal en pantallas estrechas en lugar de romper el diseño.

```rust
use std::collections::HashMap;

fn word_count(text: &str) -> HashMap<&str, usize> {
    let mut counts = HashMap::new();
    for word in text.split_whitespace() {
        *counts.entry(word).or_insert(0) += 1;
    }
    counts
}
```

```ts
// Una línea larga para comprobar el desplazamiento horizontal en el móvil: const result = await fetch(url).then((response) => response.json());
export const readingMinutes = (words: number) => Math.max(1, Math.ceil(words / 200));
```

```bash
pnpm dev   # los borradores aparecen en http://localhost:4321/blog/
```

## Antes de publicar

1. Cambia `draft` a `false`.
2. Revisa la fecha de `pubDate`.
3. Ejecuta `pnpm build` para validar el front matter.
