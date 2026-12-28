import { Link } from "react-router-dom";

function Card({ children, className = "", link_to, link_text = "", title = "", ...props }) {
  return (
    <div className={`card ${className}`} {...props}>
        {title && (
            <div className={link_text ? "flex w-full items-center justify-between" : ""}>
                <h2>{title}</h2>
                {link_text && (link_to
                    ? <Link to={link_to} className="link">{link_text}</Link>
                    : <span className="link">{link_text}</span>)}
                <hr />
            </div>
        )}
      {children}
    </div>
  )
}

export default Card