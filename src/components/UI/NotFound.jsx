import React from 'react'
import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <div>
      <h1 className='text-3xl text-center text-bold'>The pages you looking does not exits.</h1>
      <Link to={'/'} className='link text-center'>back to the dashboard</Link>
    </div>
  )
}

export default NotFound
