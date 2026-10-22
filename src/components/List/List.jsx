import { useEffect, useRef, useState } from "react"

import useScroll from "../../hooks/useScroll"

import styles from './List.module.scss'

const List = () => {
    const [todos, setTodos] = useState([])
    const [page, setPage] = useState(1)

    const parentRef = useRef()
    const childRef = useRef()

    const limit = 20    

    const intersected = useScroll(parentRef, childRef, () => fetchTodos(page, limit))

    function fetchTodos (page, limit) {
        fetch(`https://jsonplaceholder.typicode.com/todos?_limit=${limit}&_page=${page}`)
            .then(response => response.json())
            .then(json => {
                setTodos(prev => [...prev, ...json])
                setPage(prev => prev + 1)
            })
    }

    return (
        <section className="container">
            <ul className={styles.list} ref={parentRef}>
                {todos.map(todo => 
                    <li key={todo.id} className={styles.item}>
                        <div className={styles.info}>
                            <small>{todo.id}</small>
                            <h2 className={styles.title}>{todo.title}</h2>
                        </div>
                    </li>
                )}
                <div className={styles.childRef} ref={childRef}>
                    загрузка...
                </div>
            </ul>
        </section>
    )
}

export default List