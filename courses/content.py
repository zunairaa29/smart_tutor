"""
courses/content.py
-------------------
Static course data. Agents are generic — they just read whatever modules
exist here. Add a new course or module and the whole system picks it up
automatically (Orchestrator menu, Tutor, Quiz, Progress all read from this).
"""

COURSES = {
    "python": {
        "name": "Python",
        "modules": [
            {
                "id": 1,
                "title": "Python Basics",
                "objectives": [
                    "Variables and dynamic typing",
                    "Core data types: int, float, str, bool",
                    "Control flow: if/elif/else, for, while",
                ],
                "quiz_seed": [
                    {
                        "q": "What will `type(3 / 2)` return in Python 3?",
                        "answer": "float",
                    },
                    {
                        "q": "Which keyword starts a loop that repeats "
                        "while a condition is true?",
                        "answer": "while",
                    },
                    {
                        "q": "Is Python statically or dynamically typed?",
                        "answer": "dynamically typed",
                    },
                ],
            },
            {
                "id": 2,
                "title": "Functions & Data Structures",
                "objectives": [
                    "Defining functions, default/keyword args",
                    "Lists, tuples, dicts, sets and when to use each",
                    "List/dict comprehensions",
                ],
                "quiz_seed": [
                    {
                        "q": "What data structure uses key-value pairs?",
                        "answer": "dictionary",
                    },
                    {
                        "q": "Are Python tuples mutable or immutable?",
                        "answer": "immutable",
                    },
                    {
                        "q": "Write the comprehension form of "
                        "`[x*x for x in range(5)]` in words: what does it produce?",
                        "answer": "squares of 0 to 4",
                    },
                ],
            },
            {
                "id": 3,
                "title": "OOP & File Handling",
                "objectives": [
                    "Classes, `__init__`, instance methods",
                    "Exception handling with try/except",
                    "Reading and writing files with `with open(...)`",
                ],
                "quiz_seed": [
                    {
                        "q": "Which method is Python's constructor, "
                        "called automatically on object creation?",
                        "answer": "__init__",
                    },
                    {
                        "q": "Which block runs no matter what, "
                        "whether an exception occurred or not?",
                        "answer": "finally",
                    },
                    {
                        "q": "What does the `with` statement guarantee "
                        "when working with files?",
                        "answer": "the file is automatically closed",
                    },
                ],
            },
        ],
    },
    "cpp": {
        "name": "C++",
        "modules": [
            {
                "id": 1,
                "title": "C++ Basics",
                "objectives": [
                    "Syntax, compilation model (compile + link)",
                    "Static typing and core types: int, float, char, bool",
                    "Control flow: if/else, for, while",
                ],
                "quiz_seed": [
                    {
                        "q": "Is C++ statically or dynamically typed?",
                        "answer": "statically typed",
                    },
                    {
                        "q": "What header is needed for `std::cout`?",
                        "answer": "<iostream>",
                    },
                    {
                        "q": "What symbol ends most C++ statements?",
                        "answer": "semicolon",
                    },
                ],
            },
            {
                "id": 2,
                "title": "Functions, Arrays & Pointers",
                "objectives": [
                    "Function declarations, overloading, pass by value vs reference",
                    "Arrays and fixed-size storage",
                    "Pointers, `&` and `*`, pointer arithmetic basics",
                ],
                "quiz_seed": [
                    {
                        "q": "What operator gets the memory address of a variable?",
                        "answer": "& (address-of operator)",
                    },
                    {
                        "q": "What operator dereferences a pointer?",
                        "answer": "* (dereference operator)",
                    },
                    {
                        "q": "Does 'pass by reference' let a function modify "
                        "the caller's original variable?",
                        "answer": "yes",
                    },
                ],
            },
            {
                "id": 3,
                "title": "OOP in C++",
                "objectives": [
                    "Classes, constructors, access specifiers",
                    "Inheritance and virtual functions",
                    "Basics of polymorphism",
                ],
                "quiz_seed": [
                    {
                        "q": "Which keyword allows a derived class's method "
                        "to override a base class method at runtime?",
                        "answer": "virtual",
                    },
                    {
                        "q": "What access specifier hides members from "
                        "outside the class entirely?",
                        "answer": "private",
                    },
                    {
                        "q": "What is the term for one class acquiring "
                        "properties of another class?",
                        "answer": "inheritance",
                    },
                ],
            },
        ],
    },
}


def list_courses():
    return list(COURSES.keys())


def get_course(course_id: str):
    return COURSES.get(course_id)


def get_module(course_id: str, module_id: int):
    course = get_course(course_id)
    if not course:
        return None
    for m in course["modules"]:
        if m["id"] == module_id:
            return m
    return None
