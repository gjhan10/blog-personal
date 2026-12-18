/**
 * Ejercicios evaluados del curso de Java. Cada uno tiene su propio editor: el alumno parte de `starter`
 * y, al ejecutar, su salida se compara con `expected` (ver `matchesExpected`).
 * Las salidas esperadas se obtuvieron ejecutando `solution` con OpenJDK 21.
 */
export interface Exercise {
  title: string;
  statement: string;
  /** Nombre del archivo; la clase pública del código debe llamarse igual. */
  file: string;
  starter: string;
  expected: string;
  solution: string;
}

export const EXERCISES: Record<string, Exercise> = {
  'ej-fizzbuzz': {
    title: "FizzBuzz del 1 al 15",
    statement: "Imprime los números del 1 al 15, uno por línea. Si el número es múltiplo de 3 escribe Fizz; si es múltiplo de 5, Buzz; si es múltiplo de ambos, FizzBuzz.",
    file: 'FizzBuzz.java',
    starter: "public class FizzBuzz {\n  public static void main(String[] args) {\n    // Recorre los números del 1 al 15 e imprime uno por línea:\n    // \"Fizz\" si es múltiplo de 3, \"Buzz\" si es múltiplo de 5,\n    // \"FizzBuzz\" si es múltiplo de ambos y el número en otro caso.\n  }\n}",
    expected: "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz",
    solution: "public class FizzBuzz {\n  public static void main(String[] args) {\n    for (int i = 1; i <= 15; i++) {\n      if (i % 15 == 0) System.out.println(\"FizzBuzz\");\n      else if (i % 3 == 0) System.out.println(\"Fizz\");\n      else if (i % 5 == 0) System.out.println(\"Buzz\");\n      else System.out.println(i);\n    }\n  }\n}",
  },
  'ej-invertir': {
    title: "Invertir un arreglo",
    statement: "Invierte el arreglo en el mismo lugar, sin crear otro: intercambia el primer elemento con el último, el segundo con el penúltimo, y así hasta llegar al centro.",
    file: 'Invertir.java',
    starter: "import java.util.Arrays;\n\npublic class Invertir {\n  public static void main(String[] args) {\n    int[] numeros = {3, 8, 1, 9, 4};\n    System.out.println(\"Original:  \" + Arrays.toString(numeros));\n\n    // Invierte el arreglo en el mismo lugar, sin crear otro arreglo:\n    // intercambia el primero con el último, el segundo con el penúltimo...\n\n    System.out.println(\"Invertido: \" + Arrays.toString(numeros));\n  }\n}",
    expected: "Original:  [3, 8, 1, 9, 4]\nInvertido: [4, 9, 1, 8, 3]",
    solution: "import java.util.Arrays;\n\npublic class Invertir {\n  public static void main(String[] args) {\n    int[] numeros = {3, 8, 1, 9, 4};\n    System.out.println(\"Original:  \" + Arrays.toString(numeros));\n\n    for (int i = 0, j = numeros.length - 1; i < j; i++, j--) {\n      int tmp = numeros[i];\n      numeros[i] = numeros[j];\n      numeros[j] = tmp;\n    }\n\n    System.out.println(\"Invertido: \" + Arrays.toString(numeros));\n  }\n}",
  },
  'ej-palabras': {
    title: "Contar palabras con un Map",
    statement: "Cuenta cuántas veces aparece cada palabra del texto sin distinguir mayúsculas y minúsculas. Guarda el conteo en un TreeMap para que salga en orden alfabético.",
    file: 'ContarPalabras.java',
    starter: "import java.util.Map;\nimport java.util.TreeMap;\n\npublic class ContarPalabras {\n  public static void main(String[] args) {\n    String texto = \"El perro y el gato y el loro\";\n    Map<String, Integer> conteo = new TreeMap<>();\n\n    // Pasa el texto a minúsculas, sepáralo por espacios y cuenta\n    // cuántas veces aparece cada palabra (pista: merge o getOrDefault).\n\n    // Imprime una línea por palabra con el formato \"palabra: n\".\n    // El TreeMap ya las mantiene en orden alfabético.\n  }\n}",
    expected: "el: 3\ngato: 1\nloro: 1\nperro: 1\ny: 2",
    solution: "import java.util.Map;\nimport java.util.TreeMap;\n\npublic class ContarPalabras {\n  public static void main(String[] args) {\n    String texto = \"El perro y el gato y el loro\";\n    Map<String, Integer> conteo = new TreeMap<>();\n\n    for (String palabra : texto.toLowerCase().split(\" \")) {\n      conteo.merge(palabra, 1, Integer::sum);\n    }\n\n    conteo.forEach((palabra, n) -> System.out.println(palabra + \": \" + n));\n  }\n}",
  },
  'ej-ventas': {
    title: "Ventas por categoría con streams",
    statement: "Agrupa las ventas por categoría y suma sus montos con Collectors.groupingBy y Collectors.summingInt. Usa TreeMap::new como fábrica del mapa para que las categorías salgan ordenadas.",
    file: 'VentasPorCategoria.java',
    starter: "import java.util.List;\nimport java.util.Map;\nimport java.util.TreeMap;\nimport java.util.stream.Collectors;\n\npublic class VentasPorCategoria {\n  record Venta(String categoria, String producto, int monto) {}\n\n  public static void main(String[] args) {\n    List<Venta> ventas = List.of(\n        new Venta(\"Ropa\", \"Camisa\", 50),\n        new Venta(\"Tecnología\", \"Mouse\", 25),\n        new Venta(\"Hogar\", \"Lámpara\", 40),\n        new Venta(\"Ropa\", \"Pantalón\", 80),\n        new Venta(\"Tecnología\", \"Teclado\", 45),\n        new Venta(\"Hogar\", \"Silla\", 120));\n\n    // Con un stream, agrupa las ventas por categoría en un TreeMap\n    // y suma los montos de cada una (groupingBy + summingInt).\n\n    // Imprime una línea por categoría con el formato \"Categoría: total\".\n  }\n}",
    expected: "Hogar: 160\nRopa: 130\nTecnología: 70",
    solution: "import java.util.List;\nimport java.util.Map;\nimport java.util.TreeMap;\nimport java.util.stream.Collectors;\n\npublic class VentasPorCategoria {\n  record Venta(String categoria, String producto, int monto) {}\n\n  public static void main(String[] args) {\n    List<Venta> ventas = List.of(\n        new Venta(\"Ropa\", \"Camisa\", 50),\n        new Venta(\"Tecnología\", \"Mouse\", 25),\n        new Venta(\"Hogar\", \"Lámpara\", 40),\n        new Venta(\"Ropa\", \"Pantalón\", 80),\n        new Venta(\"Tecnología\", \"Teclado\", 45),\n        new Venta(\"Hogar\", \"Silla\", 120));\n\n    Map<String, Integer> totales = ventas.stream()\n        .collect(Collectors.groupingBy(Venta::categoria, TreeMap::new,\n            Collectors.summingInt(Venta::monto)));\n\n    totales.forEach((categoria, total) -> System.out.println(categoria + \": \" + total));\n  }\n}",
  },
};

/** Ejercicios de cada lección práctica, por índice de lección (`globalLesson`). */
export const LESSON_EXERCISES: Record<number, string[]> = {
  58: ['ej-fizzbuzz', 'ej-invertir', 'ej-palabras', 'ej-ventas'],
};

/** Unifica saltos de línea, quita espacios al final de cada línea y líneas vacías en los extremos. */
export function normalizeOutput(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}

export function matchesExpected(actual: string, expected: string): boolean {
  return normalizeOutput(actual) === normalizeOutput(expected);
}
