import React from 'react'

function TextArea({className='', label='', placeholder='', ...props}) {
    return (
        <div className="flex flex-col gap-1">
            <label htmlFor="">{label}</label>
            <textarea {...props} placeholder={placeholder} className={`border border-gray-500 w-full mx-1 my-1 p-2 outline-none rounded-sm bg-gray-800 ${className}`}></textarea>

        </div>
    )
}

export default TextArea
